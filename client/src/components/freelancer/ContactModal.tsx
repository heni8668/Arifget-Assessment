import { useAppDispatch, useAppSelector } from '../../app/store';
import { closeModal } from '../../store/slices/uiSlice';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function ContactModal({ name }: { name: string }) {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.modal === 'contact');
  const close = () => dispatch(closeModal());
  return (
    <Modal open={open} onClose={close} title={`Contact ${name}`}>
      <p className="text-sm text-slate-600">
        Messaging and hiring are outside the scope of this demo. In the full product, this is where you would send{' '}
        {name.split(' ')[0]} a message or a job offer.
      </p>
      <div className="mt-6 flex justify-end">
        <Button onClick={close}>Got it</Button>
      </div>
    </Modal>
  );
}
