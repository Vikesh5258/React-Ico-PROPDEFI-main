import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'; 

export const showSuccessToast = (message) => {
  toast.custom((t) => (
    <div
      className={`flex items-center gap-2 px-4 py-3 rounded-full text-white shadow-md transition-all duration-300 ${
        t.visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: '#000' }}
    >
      <CheckCircle2 color="#00C853" size={24} /> 
      <span>{message}</span>
    </div>
  ));
};

export const showErrorToast = (message) => {
  toast.custom((t) => (
    <div
      className={`flex items-center gap-2 px-4 py-3 rounded-full text-white shadow-md transition-all duration-300 ${
        t.visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: '#000' }}
    >
      <XCircle color="#FF1744" size={24} /> 
      <span>{message}</span>
    </div>
  ));
};

export const showLoadingToast = (message = 'Processing...') => {
  const toastId = toast.custom((t) => (
    <div
      className={`flex items-center gap-2 px-4 py-3 rounded-full text-white shadow-md transition-all duration-300 ${
        t.visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: '#000' }}
    >
      <Loader2 className="animate-spin" color="#FFA000" size={24} />
      <span>{message}</span>
    </div>
  ), { id: 'loading-toast' });

  return toastId; 
};
