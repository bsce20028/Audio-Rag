"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Mic2, Upload, Clock, Home, Zap } from "lucide-react";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/history", label: "History", icon: Clock },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Mic2 size={18} color="#fff" />
        </div>
        <span className="sidebar-logo-text">AudioRAG</span>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`nav-item ${pathname === href ? "active" : ""}`}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      <div style={{ marginTop: "auto", paddingTop: 16 }}>
        <div style={{
          padding: "12px",
          borderRadius: 10,
          background: "rgba(59,130,246,0.08)",
          border: "1px solid rgba(59,130,246,0.15)",
          marginBottom: 12,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Zap size={13} color="#60a5fa" />
            <span style={{ fontSize: 11, fontWeight: 600, color: "#60a5fa", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Pro Tip
            </span>
          </div>
          <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
            Upload a meeting recording and ask specific questions to get instant answers.
          </p>
        </div>

        <button className="sidebar-upload-btn" onClick={() => router.push("/upload")}>
          <Upload size={15} />
          New Upload
        </button>
      </div>
    </aside>
  );
}
