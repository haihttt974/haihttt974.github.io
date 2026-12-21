import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Heart, Sparkles } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  GRA_SHEET_CSV_URL,
  findGraInvitee,
} from "@/config/gra-invites";
import "@/styles/gra.css";

type InviteState = "loading" | "ready" | "missing";

export default function Gra() {
  const { username = "" } = useParams();
  const slug = username.trim().toLowerCase();
  const [inviteeName, setInviteeName] = useState("");
  const [state, setState] = useState<InviteState>("loading");

  useEffect(() => {
    const controller = new AbortController();
    setInviteeName("");
    setState("loading");
    document.title = "Lời mời tốt nghiệp";
    document.body.classList.add("gra-active");

    fetch(GRA_SHEET_CSV_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load invitation sheet");
        return response.text();
      })
      .then((csv) => {
        const name = findGraInvitee(csv, slug);
        if (name) {
          setInviteeName(name);
          setState("ready");
        } else setState("missing");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("missing");
      });

    return () => {
      controller.abort();
      document.body.classList.remove("gra-active");
    };
  }, [slug]);

  if (state === "loading") {
    return <main className="gra-page gra-page-state"><div className="gra-loader" aria-label="Đang tải lời mời" /></main>;
  }

  if (state === "missing" || !inviteeName) return <Navigate to="/graduation" replace />;

  return (
    <main className="gra-page">
      <div className="gra-orbit gra-orbit-one" aria-hidden="true" />
      <div className="gra-orbit gra-orbit-two" aria-hidden="true" />
      <div className="gra-grain" aria-hidden="true" />
      <header className="gra-topbar"><span>HAIIT / GRADUATION</span><span>INVITATION 01</span></header>
      <section className="gra-card" aria-labelledby="gra-title">
        <div className="gra-card-mark"><Sparkles size={15} /> A PERSONAL INVITATION</div>
        <p className="gra-kicker">THÂN GỬI</p>
        <h1 id="gra-title">{inviteeName}</h1>
        <div className="gra-divider"><span /><Heart size={15} fill="currentColor" /><span /></div>
        <p className="gra-message">Mình trân trọng mời bạn đến chung vui trong một ngày rất đặc biệt — ngày khép lại một hành trình và mở ra chương tiếp theo.</p>
        <div className="gra-date"><CalendarDays size={18} /><span><strong>15.01.2027</strong><small>15:00 · HUTECH Thu Duc Campus</small></span></div>
        <Link className="gra-cta" to="/graduation">Mở thiệp tốt nghiệp <ArrowRight size={18} /></Link>
        <p className="gra-note">Lời mời này được gửi riêng cho bạn · /gra/{slug}</p>
      </section>
      <footer className="gra-footer"><span>WITH GRATITUDE</span><span>CLASS OF 2026</span></footer>
    </main>
  );
}
