import { motion } from 'framer-motion';
import { CertificateData } from '@/types/certificate';
import { formatDate } from '@/utils/certificateGenerator';
import { Award, QrCode } from 'lucide-react';

interface CertificatePreviewProps {
  data: CertificateData;
}

const CertificatePreview = ({ data }: CertificatePreviewProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="relative bg-certificate-bg border-4 border-certificate-border rounded-lg p-8 shadow-elevated overflow-hidden"
      style={{ aspectRatio: '297/210' }}
    >
      {/* Decorative corners */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-certificate-gold" />
      <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-certificate-gold" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-certificate-gold" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-certificate-gold" />

      <div className="flex flex-col items-center text-center h-full justify-between py-2">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2 text-certificate-gold">
            <Award className="w-5 h-5" />
          </div>
          <h1 className="font-certificate text-xl font-bold text-certificate-text tracking-wide">
            CERTIFICATE
          </h1>
          <p className="font-certificate text-xs text-muted-foreground tracking-widest">
            OF INTERNSHIP COMPLETION
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-2 max-w-full">
          <p className="text-[10px] text-muted-foreground">This is to certify that</p>
          <h2 className="font-certificate text-lg font-bold text-primary tracking-wide border-b border-certificate-gold pb-1">
            {data.internName || 'Intern Name'}
          </h2>
          <p className="text-[10px] text-muted-foreground">
            has successfully completed an internship in
          </p>
          <p className="font-certificate text-sm font-semibold text-certificate-text">
            {data.internshipDomain || 'Domain/Role'}
          </p>
          <p className="text-[10px] text-muted-foreground">at</p>
          <p className="font-certificate text-sm font-semibold text-certificate-text">
            {data.organizationName || 'Organization Name'}
          </p>
          <p className="text-[10px] text-muted-foreground">
            from {data.startDate ? formatDate(data.startDate) : 'Start Date'} to{' '}
            {data.endDate ? formatDate(data.endDate) : 'End Date'}
          </p>
        </div>

        {/* Signature */}
        <div className="space-y-1">
          <div className="w-24 h-px bg-muted-foreground mx-auto" />
          <p className="font-certificate text-xs font-semibold text-certificate-text">
            {data.signatoryName || 'Signatory Name'}
          </p>
          <p className="font-certificate text-[10px] italic text-muted-foreground">
            {data.signatoryDesignation || 'Designation'}
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-end w-full text-[8px] text-muted-foreground">
          <div className="text-left">
            <p>Issue Date: {data.issueDate ? formatDate(data.issueDate) : 'N/A'}</p>
            <p>ID: {data.certificateId || 'N/A'}</p>
          </div>
          <div className="flex items-center gap-1">
            <QrCode className="w-6 h-6 text-muted-foreground/50" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CertificatePreview;
