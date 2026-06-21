import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import CalculatorPage from "./pages/CalculatorPage";
import JobCardListPage from "./pages/JobCardListPage";
import JobCardDetailPage from "./pages/JobCardDetailPage";
import BillListPage from "./pages/BillListPage";
import BillDetailPage from "./pages/BillDetailPage";
import PrintPage from "./pages/PrintPage";
import ManagePage from "./pages/ManagePage";
import TopBar from "./components/TopBar";
import BottomNav from "./components/BottomNav";

function Shell() {
  const { member, workshop, loading, isManager } = useAuth();
  const [tab, setTab] = useState("calculator");
  const [view, setView] = useState({ name: "list" });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-inkSoft">Loading…</div>;
  }

  if (!member || !workshop) {
    return <LoginPage />;
  }

  const goTab = (t) => {
    setTab(t);
    setView({ name: "list" });
  };

  const renderJobCards = () => {
    if (view.name === "detail") {
      return (
        <JobCardDetailPage
          jobId={view.id}
          onBack={() => setView({ name: "list" })}
          onPrint={(id) => setView({ name: "print", jobId: id })}
        />
      );
    }
    if (view.name === "print") {
      return <PrintPage jobId={view.jobId} onBack={() => setView({ name: "detail", id: view.jobId })} />;
    }
    return (
      <JobCardListPage
        onOpen={(id) => setView({ name: "detail", id })}
        onNew={() => setView({ name: "detail", id: null })}
      />
    );
  };

  const renderBilling = () => {
    if (view.name === "detail") {
      return (
        <BillDetailPage
          billId={view.id}
          onBack={() => setView({ name: "list" })}
          onPrint={(id) => setView({ name: "print", billId: id })}
        />
      );
    }
    if (view.name === "print") {
      return <PrintPage billId={view.billId} onBack={() => setView({ name: "detail", id: view.billId })} />;
    }
    return (
      <BillListPage
        onOpen={(id) => setView({ name: "detail", id })}
        onNew={() => setView({ name: "detail", id: null })}
      />
    );
  };

  const perms = isManager ? { calculator: true, jobcard: true, billing: true } : member.permissions || {};

  let content;
  if (tab === "calculator" && perms.calculator) content = <CalculatorPage />;
  else if (tab === "jobcards" && perms.jobcard) content = renderJobCards();
  else if (tab === "billing" && perms.billing) content = renderBilling();
  else if (tab === "manage" && isManager) content = <ManagePage />;
  else
    content = (
      <div className="text-center py-20 text-inkSoft px-6">
        You don't have access to this section. Ask your manager to enable it for you.
      </div>
    );

  return (
    <div className="min-h-screen bg-paper">
      <TopBar />
      <div className="max-w-md mx-auto">{content}</div>
      <BottomNav active={tab} onChange={goTab} permissions={perms} isManager={isManager} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
