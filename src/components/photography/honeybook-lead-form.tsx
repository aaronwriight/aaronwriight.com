"use client";

import Script from "next/script";
import { honeybookLeadForm, leadFormReady } from "@/data/photography";

// HoneyBook's lead form, from the parts of its embed code set in src/data/photography.ts. HoneyBook's script finds the
// placeholder by its class and draws the form inside it; each inquiry becomes a project in HoneyBook.
export function HoneyBookLeadForm() {
  if (!leadFormReady) return null;
  const { pid, form } = honeybookLeadForm;
  return (
    <>
      <div className={`hb-p-${pid}-${form}`} />
      <Script id="honeybook-lead-form" strategy="afterInteractive">
        {`(function(h,b,s,n,i,p,e,t){h._HB_=h._HB_||{};h._HB_.pid=i;t=b.createElement(s);t.type="text/javascript";t.async=!0;t.src=n;e=b.getElementsByTagName(s)[0];e.parentNode.insertBefore(t,e);})(window,document,"script","https://widget.honeybook.com/assets_users_production/websiteplacements/placement-controller.min.js",${JSON.stringify(pid)});`}
      </Script>
    </>
  );
}
