"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Inbox, Phone, PhoneCall, Search, Sparkles, Trash2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/actions";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/admin/fields";
import { FilterStat, PageBanner } from "./decor";
import { card, ErrorText, iconBtn, input, table, tableWrap, td, th, thead, tr, useAction } from "./ui";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  location: string;
  area: string;
  notes: string;
  file_name: string;
  source_page: string;
  status: EnquiryStatus;
  received: string;
};

type Filter = "all" | EnquiryStatus;

const statusLabel: Record<EnquiryStatus, string> = { new: "New", contacted: "Contacted", closed: "Closed" };
const statusColor: Record<EnquiryStatus, string> = {
  new: "border-rose-300 bg-rose-50 text-rose-700",
  contacted: "border-amber-300 bg-amber-50 text-amber-800",
  closed: "border-emerald-300 bg-emerald-50 text-emerald-700",
};

/** wa.me wants the country code; most visitors type a 10 digit Indian number. */
function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (!phone.startsWith("+")) {
    digits = digits.replace(/^0+/, "");
    if (digits.length === 10) digits = `91${digits}`;
  }
  return `https://wa.me/${digits}`;
}

function LeadRow({ lead }: { lead: Lead }) {
  const { pending, error, run } = useAction();
  const [open, setOpen] = useState(false);

  const details = [
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Service", lead.service],
    ["Location", lead.location],
    ["Area / size", lead.area],
    ["File (sent on WhatsApp)", lead.file_name],
    ["Sent from", lead.source_page],
    ["Received", lead.received],
  ].filter(([, value]) => value);

  return (
    <>
      <tr className={tr}>
        <td className={td}>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="group flex cursor-pointer items-center gap-2 text-left">
            <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            <span className="min-w-0">
              <span className="block break-words font-bold text-[#0B1B2B] group-hover:text-[#B8892B]">{lead.name}</span>
              <span className="block text-xs text-slate-500">{lead.received}</span>
            </span>
          </button>
          <ErrorText message={error} />
        </td>
        <td className={`${td} whitespace-nowrap max-md:hidden`}>
          <a href={`tel:${lead.phone}`} className="font-semibold text-slate-700 hover:text-[#B8892B]">
            {lead.phone}
          </a>
        </td>
        <td className={`${td} max-lg:hidden`}>
          <span className="block text-slate-700">{lead.service}</span>
          <span className="block text-xs text-slate-500">{lead.location}</span>
        </td>
        <td className={td}>
          <select
            className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-bold outline-none focus:ring-2 focus:ring-[#D4AF37]/40 ${statusColor[lead.status]}`}
            aria-label={`Status of ${lead.name}`}
            value={lead.status}
            disabled={pending}
            onChange={(e) => run(() => setEnquiryStatus(lead.id, e.target.value))}
          >
            {ENQUIRY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel[status]}
              </option>
            ))}
          </select>
        </td>
        <td className={td}>
          <span className="flex justify-end gap-1.5">
            <a href={`tel:${lead.phone}`} className={iconBtn} aria-label={`Call ${lead.name}`} title="Call">
              <Phone className="h-4 w-4" />
            </a>
            <a href={whatsappLink(lead.phone)} target="_blank" rel="noopener noreferrer" className={`${iconBtn} !text-[#25D366]`} aria-label={`WhatsApp ${lead.name}`} title="WhatsApp">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
            <button
              type="button"
              className={`${iconBtn} !text-rose-600 max-sm:hidden`}
              aria-label={`Delete enquiry from ${lead.name}`}
              title="Delete"
              disabled={pending}
              onClick={() => {
                if (confirm(`Delete the enquiry from "${lead.name}"? This cannot be undone.`)) run(() => deleteEnquiry(lead.id));
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </span>
        </td>
      </tr>
      {open && (
        <tr className="bg-slate-50">
          <td colSpan={5} className="px-4 py-4">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {details.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</dt>
                  <dd className="break-words text-sm text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
            {lead.notes && (
              <div className="mt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Notes</p>
                <p className="whitespace-pre-wrap break-words text-sm text-slate-800">{lead.notes}</p>
              </div>
            )}
            <button
              type="button"
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-rose-600 sm:hidden"
              disabled={pending}
              onClick={() => {
                if (confirm(`Delete the enquiry from "${lead.name}"? This cannot be undone.`)) run(() => deleteEnquiry(lead.id));
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </td>
        </tr>
      )}
    </>
  );
}

export default function LeadsList({ leads, total }: { leads: Lead[]; total: number }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const stats = [
    { key: "all" as const, label: "All", icon: Inbox },
    { key: "new" as const, label: "New", icon: Sparkles },
    { key: "contacted" as const, label: "Contacted", icon: PhoneCall },
    { key: "closed" as const, label: "Closed", icon: CheckCircle2 },
  ];
  const count = (key: Filter) => (key === "all" ? leads.length : leads.filter((lead) => lead.status === key).length);

  const query = search.trim().toLowerCase();
  const shown = leads.filter(
    (lead) =>
      (filter === "all" || lead.status === filter) &&
      (!query || `${lead.name} ${lead.phone} ${lead.email} ${lead.service} ${lead.location}`.toLowerCase().includes(query)),
  );

  return (
    <>
      <PageBanner icon={Inbox} title="Contact" gold="Leads" text="Enquiries sent from the website, newest first." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ key, label, icon }) => (
          <FilterStat key={key} icon={icon} label={label} value={count(key)} active={filter === key} onClick={() => setFilter(key)} />
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          className={`${input} !pl-10`}
          placeholder="Search name, phone, service or location..."
          aria-label="Search leads"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {total > leads.length && (
        <p className="text-sm text-slate-500">
          Showing the latest {leads.length} of {total} enquiries.
        </p>
      )}

      {shown.length === 0 ? (
        <p className={`${card} py-10 text-center text-sm text-slate-500`}>{leads.length ? "Nothing found." : "No enquiries yet."}</p>
      ) : (
        <div className={tableWrap}>
          <table className={table}>
            <thead className={thead}>
              <tr>
                <th scope="col" className={th}>Name</th>
                <th scope="col" className={`${th} max-md:hidden`}>Phone</th>
                <th scope="col" className={`${th} max-lg:hidden`}>Requirement</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((lead) => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
