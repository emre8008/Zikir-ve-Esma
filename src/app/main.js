import "../ui/styles.css";
import { initState } from "../core/state.js";
import { initCloud } from "../services/cloud.js";
import { initFeedback } from "../ui/feedback.js";
import { initTheme } from "../ui/theme.js";
import { initSheet } from "../ui/sheet.js";
import { initNavigation } from "./navigation.js";
import { initProgress } from "../modules/zikir/progress.js";
import { initShell } from "./shell.js";
import { initLibrary } from "../modules/library/library.js";
import { initFreeCounter } from "../modules/zikir/free-counter.js";
import { initSettings } from "../modules/settings/settings.js";
import { initReader } from "../modules/zikir/reader.js";
import { initPwa } from "./pwa.js";

// Sıra önemlidir: depolama dinleyicileri önce, açılış (initPwa) en son.
initState();
initCloud();
initFeedback();
initTheme();
initSheet();
initNavigation();
initProgress();
initShell();
initLibrary();
initFreeCounter();
initSettings();
initReader();
initPwa();
