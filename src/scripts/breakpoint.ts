// The one place that defines which layout a screen gets. Keep in sync with the two
// @media rules at the top of src/styles/base.css (CSS cannot import this value).
export const BREAK = 860; // <= 860px: phone layout "D"; >= 861px: desktop layout "C"
export const HIDE_C = `(max-width: ${BREAK}px)`; // media where the desktop tree is hidden
export const HIDE_D = `(min-width: ${BREAK + 1}px)`; // media where the phone tree is hidden
