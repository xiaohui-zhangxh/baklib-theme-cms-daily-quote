import { Controller } from "@hotwired/stimulus"

const TURBO_STREAM_ACCEPT = "text/vnd.turbo-stream.html"

export default class extends Controller {
  static targets = ["days", "monthLabel", "prevMonth", "nextMonth", "calendar", "modal", "modalPanel", "modalClose", "modalPrev", "modalNext"]

  connect() {
    this.quotesByDate = this._readQuotesData()
    this.sortedDates = Object.keys(this.quotesByDate).sort()
    this.currentYear = new Date().getFullYear()
    this.currentMonth = new Date().getMonth()
    this._renderCalendar()
    this._bindModal()
  }

  _readQuotesData() {
    const container = document.getElementById("quotes-data")
    if (!container) return {}
    const items = container.querySelectorAll("[data-quote]")
    const map = {}
    items.forEach((el) => {
      const date = el.dataset.date
      if (!date) return
      map[date] = {
        path: el.dataset.path || "",
        title: el.dataset.title ? this._decodeHtml(el.dataset.title) : "",
        thumb: el.dataset.thumb || ""
      }
    })
    return map
  }

  _decodeHtml(str) {
    const div = document.createElement("div")
    div.innerHTML = str
    return div.textContent || str
  }

  _renderCalendar() {
    const ROWS = 5
    const CELLS_PER_ROW = 7
    const TOTAL_CELLS = ROWS * CELLS_PER_ROW

    const year = this.currentYear
    const month = this.currentMonth
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startWeekday = firstDay.getDay()
    const daysInMonth = lastDay.getDate()
    const today = new Date()
    const todayYear = today.getFullYear()
    const todayMonth = today.getMonth()
    const todayDate = today.getDate()

    const prevMonth = month === 0 ? 11 : month - 1
    const prevYear = month === 0 ? year - 1 : year
    const lastDayPrev = new Date(year, month, 0).getDate()
    const nextMonth = month === 11 ? 0 : month + 1
    const nextYear = month === 11 ? year + 1 : year

    const monthNames = [
      "1月", "2月", "3月", "4月", "5月", "6月",
      "7月", "8月", "9月", "10月", "11月", "12月"
    ]
    this.monthLabelTarget.textContent = `${year}年${monthNames[month]}`

    const cells = []
    for (let i = 0; i < startWeekday; i++) {
      const d = lastDayPrev - startWeekday + 1 + i
      const dateKey = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
      cells.push({ dateKey, dayNum: d, isCurrentMonth: false })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
      cells.push({ dateKey, dayNum: d, isCurrentMonth: true })
    }
    const trailingCount = TOTAL_CELLS - cells.length
    for (let i = 0; i < trailingCount; i++) {
      const d = i + 1
      const dateKey = `${nextYear}-${String(nextMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
      cells.push({ dateKey, dayNum: d, isCurrentMonth: false })
    }

    let html = ""
    for (const { dateKey, dayNum, isCurrentMonth } of cells) {
      const quote = this.quotesByDate[dateKey]
      const hasQuote = !!quote
      const isToday = isCurrentMonth && todayYear === year && todayMonth === month && todayDate === dayNum
      const title = quote ? (quote.title || "").slice(0, 14) : ""
      const dayEl = hasQuote ? "button" : "div"
      const dayAttrs = hasQuote
        ? `type="button" data-action="click->quote-calendar#openDay" title="${this._escapeAttr(quote.title || "")}"`
        : ""
      const cellClass = [
        "calendar-cell",
        hasQuote ? "calendar-cell--has-quote" : "calendar-cell--no-quote",
        isToday ? "calendar-cell--today" : "",
        !isCurrentMonth ? "calendar-cell--other-month" : ""
      ].filter(Boolean).join(" ")
      const thumbImg = hasQuote && quote.thumb
        ? `<img src="${this._escapeAttr(quote.thumb)}" alt="${this._escapeAttr(quote.title || "")}" class="w-full object-cover" />`
        : ""
      html += `
        <${dayEl} class="${cellClass}" data-date="${dateKey}" ${dayAttrs}>
          ${thumbImg}
          <span class="calendar-cell__date">${dayNum}</span>
          ${hasQuote ? `<span class="calendar-cell__quote">${this._escapeHtml(title)}</span>` : ""}
        </${dayEl}>
      `
    }
    this.daysTarget.innerHTML = html
  }

  _escapeHtml(s) {
    const div = document.createElement("div")
    div.textContent = s
    return div.innerHTML
  }

  _escapeAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
  }

  openDay(e) {
    const btn = e.currentTarget
    const dateKey = btn.dataset.date
    if (!dateKey || !this.quotesByDate[dateKey]) return
    this._openModal(dateKey)
  }

  prevMonth() {
    if (this.currentMonth === 0) {
      this.currentYear -= 1
      this.currentMonth = 11
    } else {
      this.currentMonth -= 1
    }
    this._renderCalendar()
  }

  nextMonth() {
    if (this.currentMonth === 11) {
      this.currentYear += 1
      this.currentMonth = 0
    } else {
      this.currentMonth += 1
    }
    this._renderCalendar()
  }

  _openModal(dateKey) {
    this._currentModalDateKey = dateKey
    this.modalTarget.removeAttribute("data-quote-modal-cloak")
    this.modalTarget.classList.remove("hidden")
    document.body.style.overflow = "hidden"
    const path = this.quotesByDate[dateKey]?.path
    if (path) this._loadModalContent(path)
  }

  _closeModal() {
    this.modalTarget.setAttribute("data-quote-modal-cloak", "")
    this.modalTarget.classList.add("hidden")
    document.body.style.overflow = ""
  }

  _loadModalContent(path) {
    const frame = document.getElementById("quote-modal-frame")
    if (!frame) return
    frame.innerHTML = '<p class="py-12 text-center text-stone-400">加载中…</p>'
    fetch(path, {
      headers: { Accept: TURBO_STREAM_ACCEPT },
      credentials: "same-origin"
    })
      .then((r) => {
        if (!r.ok) throw new Error(r.statusText)
        return r.text()
      })
      .then((html) => {
        const isTurboStream = typeof html === "string" && html.includes("<turbo-stream")
        if (isTurboStream && window.Turbo?.renderStreamMessage) {
          window.Turbo.renderStreamMessage(html)
        } else if (!isTurboStream) {
          frame.innerHTML = '<p class="py-12 text-center text-stone-500">加载失败</p>'
        }
      })
      .catch(() => {
        frame.innerHTML = '<p class="py-12 text-center text-stone-500">加载失败</p>'
      })
  }

  _bindModal() {
    this.modalCloseTarget.addEventListener("click", () => this._closeModal())
    this.modalTarget.addEventListener("click", (e) => {
      if (e.target === this.modalTarget) this._closeModal()
    })
    this.modalPrevTarget.addEventListener("click", () => this._modalPrevDay())
    this.modalNextTarget.addEventListener("click", () => this._modalNextDay())
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this._closeModal()
      if (!this.modalTarget.classList.contains("hidden")) {
        if (e.key === "ArrowLeft") this._modalPrevDay()
        if (e.key === "ArrowRight") this._modalNextDay()
      }
    })
  }

  _modalPrevDay() {
    const idx = this.sortedDates.indexOf(this._currentModalDateKey)
    if (idx <= 0) return
    this._currentModalDateKey = this.sortedDates[idx - 1]
    this._syncCalendarToModalDate()
    const path = this.quotesByDate[this._currentModalDateKey]?.path
    if (path) this._loadModalContent(path)
  }

  _modalNextDay() {
    const idx = this.sortedDates.indexOf(this._currentModalDateKey)
    if (idx < 0 || idx >= this.sortedDates.length - 1) return
    this._currentModalDateKey = this.sortedDates[idx + 1]
    this._syncCalendarToModalDate()
    const path = this.quotesByDate[this._currentModalDateKey]?.path
    if (path) this._loadModalContent(path)
  }

  /**
   * 若弹窗当前日期所在月份与日历显示月份不一致，则切换日历到该月并重新渲染
   */
  _syncCalendarToModalDate() {
    const key = this._currentModalDateKey
    if (!key || key.length < 7) return
    const [y, m] = key.split("-").map(Number)
    const year = y
    const month = m - 1
    if (this.currentYear !== year || this.currentMonth !== month) {
      this.currentYear = year
      this.currentMonth = month
      this._renderCalendar()
    }
  }
}
