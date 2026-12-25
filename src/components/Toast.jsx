import { Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Toast = () => {
  const { toast } = useCart();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <Check size={15} strokeWidth={2} />
      <span>{toast}</span>
    </div>
  );
};

export default Toast;
