import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SECTIONS = [
  ["Information we collect", "Your name, email address, and optional phone number; your role (volunteer or staff) and volunteer position; shift check-in and check-out times; activities you log with animals, including notes and photos; and messages you send to other members of your shelter."],
  ["How we use it", "To coordinate volunteer activity, suggest and prioritize enrichment tasks for animals, let staff and volunteers communicate, and show shelter staff how animals are being cared for."],
  ["Who can see it", "Only members of your shelter. Staff can see volunteer names, contact details, shift history, and activity. Volunteers can see animal information and tasks for their shelter. Photos are stored privately and shown only to signed-in members of the shelter."],
  ["Sharing", "We do not sell your personal information. We do not share it with third parties except service providers that run the app on our behalf."],
  ["Data retention and deletion", "We keep your information while your account is active. You can delete your account at any time from the Profile page. Deleting your account removes your profile, contact entry, and shift records and signs you out. Activity logs and messages already shared with your shelter may remain as part of the shelter's care records."],
  ["Children", "ShelterFlow is not intended for children under 13."],
  ["Changes", "We may update this policy from time to time. Continued use of the app means you accept the updated policy."],
  ["Contact", "Questions about your data? Contact your shelter's staff administrator or the creator of this app at laya.prathiban@gmail.com."],
];

export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto p-5 space-y-5">
      <Link to="/profile" aria-label="Back" className="inline-block text-[#1e3a5f]"><ArrowLeft className="w-6 h-6" strokeWidth={1} /></Link>
      <h1 className="font-heading text-3xl">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">Last updated: November 8, 2026</p>
      {SECTIONS.map(([t, b]) => (
        <section key={t} className="space-y-1">
          <h2 className="font-heading text-lg">{t}</h2>
          <p className="text-sm leading-relaxed">{b}</p>
        </section>
      ))}
    </div>
  );
}