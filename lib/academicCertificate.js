export async function downloadAcademicCertificate({ name }) {
    const [{ pdf }, { default: CertificateDocument }, React] = await Promise.all([
        import('@react-pdf/renderer'),
        import('@/components/profile/AcademicCertificateDocument'),
        import('react'),
    ]);
    const origin = window.location.origin;

    const certificate = React.createElement(CertificateDocument, {
        name,
        logoUrl: `${origin}/assets/images/platform_logo.svg`,
        cofoundersSignatureUrl: `${origin}/assets/images/signature-cofounders.png`,
        issuedDate: new Intl.DateTimeFormat('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(new Date()),
    });
    const blob = await pdf(certificate).toBlob();
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'certificat-estt-community.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60000);
}
