import { PageTitle } from '../components/ui';
import PaymentFlow from '../components/PaymentFlow';

export default function PembayaranPage() {
  return <div>
    <PageTitle title="Catat Pembayaran" description="Pilih sesi yang dibayar, nominal terhitung otomatis." />
    <PaymentFlow
      studentsUrl="/siswa"
      studentsParams={{ limit: 100, status: 'Aktif' }}
      unpaidUrl="/pembayaran/sesi-belum-bayar"
      submitUrl="/pembayaran"
      extraPayload={{ dicatat_oleh: 'admin' }}
    />
  </div>;
}
