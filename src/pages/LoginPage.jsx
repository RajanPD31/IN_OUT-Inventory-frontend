import { ArrowRight, Eye, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import useAuth from "../hooks/useAuth";

function AccessCard({ icon: Icon, iconClass, title, text, action, onClick, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-brand-500 hover:shadow-md focus-visible:ring-3 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon className="size-6" />
      </span>
      <span className="flex-1">
        <span className="block text-lg font-semibold text-slate-900">{title}</span>
        <span className="mt-1 block text-sm text-slate-500">{text}</span>
        <span
          className={`mt-3 inline-flex items-center gap-1.5 text-sm font-semibold ${
            primary ? "text-brand-600" : "text-slate-700"
          }`}
        >
          {action}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </span>
      </span>
    </button>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { enterAsViewer } = useAuth();

  const continueAsViewer = () => {
    enterAsViewer();
    navigate("/", { replace: true });
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-bold text-navy-900">Welcome</h2>
      <p className="mt-1 text-slate-500">Choose how you want to open the register.</p>

      <div className="mt-8 space-y-4">
        <AccessCard
          icon={ShieldCheck}
          iconClass="bg-brand-50 text-brand-600"
          title="Admin"
          text="Sign in to add, edit and delete material records."
          action="Admin login"
          onClick={() => navigate("/admin/login")}
          primary
        />
        <AccessCard
          icon={Eye}
          iconClass="bg-emerald-50 text-emerald-600"
          title="Viewer"
          text="Browse, search and export the register. Read-only, no sign-in needed."
          action="Continue as viewer"
          onClick={continueAsViewer}
        />
      </div>
    </AuthLayout>
  );
}
