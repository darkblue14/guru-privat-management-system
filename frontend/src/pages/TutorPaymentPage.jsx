import { PageTitle } from '../components/ui';
import PaymentFlow from '../components/PaymentFlow';

export default function TutorPaymentPage() {
  return <div>
    <PageTitle title="Catat Pembayaran" description="Pembayaran siswa binaan Anda: pilih sesi, nominal terhitung otomatis." />
    <PaymentFlow
      studentsUrl="/tutor/students"
      unpaidUrl="/tutor/payments/unpaid-sessions"
      submitUrl="/tutor/payments"
    />
  </div>;
}
