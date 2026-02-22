import { CheckCircle, XCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

const icons = { success: <CheckCircle size={18} color="var(--green)" />, error: <XCircle size={18} color="var(--red)" />, info: <Info size={18} color="var(--cyan)" /> };

export default function Toast() {
    const { toast } = useApp();
    if (!toast) return null;
    return (
        <div className="toast-wrap">
            <div className={`toast ${toast.type}`}>
                {icons[toast.type] || icons.info}
                <span style={{ fontSize: '0.9rem', color: 'var(--txt)' }}>{toast.msg}</span>
            </div>
        </div>
    );
}
