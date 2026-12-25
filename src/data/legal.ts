export const FORM_URL =
  "https://script.google.com/macros/s/AKfycbxbVqe12fvc_UmZUX3T4TfXwdg8-i7rf_Mf4vxmc1ZihNzWPd7mKi_uz2PpdiCVqZgU/exec";

export const PRIVACY_PATH = "/form/privacy/";
export const TERMS_PATH = "/form/terms/";

export const LEGAL_ROBOTS = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
} as const;
