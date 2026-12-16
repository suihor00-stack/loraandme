import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "@/components/error-boundary";
import "./index.css";

const root = createRoot(document.getElementById("root")!, {
  onCaughtError: (error, info) => console.error(error, info.componentStack),
});
async function start() {
  if (/^\/admin\/?$/.test(location.pathname)) {
    const { default: Admin } = await import("./admin/Admin");
    root.render(
      <ErrorBoundary>
        <Admin />
      </ErrorBoundary>,
    );
    return;
  }
  if (import.meta.env.VITE_LIVE_CATALOG === "true") {
    root.render(
      <div className="p-16 text-center" role="status">
        Loading Lora &amp; Me…
      </div>,
    );
    try {
      await (await import("./admin/catalog")).loadShop();
    } catch {
      root.render(
        <div className="p-16 text-center" role="alert">
          Our collection is temporarily unavailable.{" "}
          <button className="underline" onClick={() => location.reload()}>
            Try again
          </button>
        </div>,
      );
      return;
    }
  }
  const { default: App } = await import("./App");
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
}
void start();
