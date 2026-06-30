import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { hideToast } from '../../store/slices/uiSlice';

const Toast = () => {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => dispatch(hideToast()), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg bg-white border border-slate-200">
      {isError ? (
        <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
      ) : (
        <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
      )}
      <p className="text-sm font-medium text-slate-800">{toast.message}</p>
      <button onClick={() => dispatch(hideToast())} className="text-slate-400 hover:text-slate-600">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;
