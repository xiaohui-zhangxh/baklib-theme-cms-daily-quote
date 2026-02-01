import { Application } from "@hotwired/stimulus"

const application = Application.start()
window.Stimulus = application

import quote_calendar_controller from "./quote_calendar_controller"
application.register("quote-calendar", quote_calendar_controller)
