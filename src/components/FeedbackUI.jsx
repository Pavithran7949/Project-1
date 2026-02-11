import { useEffect } from "react";
import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle } from "react-icons/fa";
import "./FeedbackUI.css";

const toneIcons = {
  success: FaCheckCircle,
  error: FaExclamationTriangle,
  warning: FaExclamationTriangle,
  info: FaInfoCircle,
};

export function FeedbackToast({ toast, onClose }) {
  useEffect(() => {
    if (!toast || toast.persistent) return undefined;

    const timeoutId = window.setTimeout(() => {
      onClose();
    }, toast.duration ?? 2600);

    return () => window.clearTimeout(timeoutId);
  }, [toast, onClose]);

  if (!toast) return null;

  const ToneIcon = toneIcons[toast.type] ?? FaInfoCircle;

  return (
    <div className={`feedback-toast tone-${toast.type ?? "info"}`} role="status" aria-live="polite">
      <div className="feedback-toast-icon">
        <ToneIcon />
      </div>
      <p className="feedback-toast-text">{toast.message}</p>
      <button
        type="button"
        className="feedback-toast-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        x
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="feedback-confirm-overlay" onClick={onCancel}>
      <div className="feedback-confirm-card" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>

        <div className="feedback-confirm-actions">
          <button type="button" className="feedback-btn secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="feedback-btn danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

