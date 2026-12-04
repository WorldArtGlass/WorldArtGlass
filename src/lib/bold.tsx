import React from "react";

/** Shows **word** as bold. Everything else stays plain text. */
export const bold = (text: string) => text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
