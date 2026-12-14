import { PageTitle } from '../components/ui';
import { FeeEstimator } from '../components/FeeEstimator';

export default function EstimasiTarifPage() {
  return (
    <div className="min-w-0">
      <PageTitle
        title="Estimasi Tarif"
        description="Hitung cepat saran tarif per pertemuan untuk calon siswa baru atau simulasi sesi."
      />
      <FeeEstimator endpoint="/ai/predict-fee" />
    </div>
  );
}
