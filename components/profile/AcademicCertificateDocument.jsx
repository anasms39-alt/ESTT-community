import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const styles = StyleSheet.create({
    page: {
        padding: 28,
        backgroundColor: '#f5f8fc',
        fontFamily: 'Helvetica',
        color: '#202b3c',
    },
    frame: {
        flex: 1,
        padding: 24,
        borderWidth: 2,
        borderColor: '#0059b3',
        backgroundColor: '#fffefa',
        position: 'relative',
    },
    innerFrame: {
        position: 'absolute',
        top: 6,
        right: 6,
        bottom: 6,
        left: 6,
        borderWidth: 0.7,
        borderColor: '#d8b66a',
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    header: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e6eaf0',
    },
    logo: {
        width: 205,
        height: 50,
        objectFit: 'contain',
    },
    award: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 13,
    },
    eyebrow: {
        color: '#a27b2f',
        fontSize: 9,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    title: {
        marginTop: 9,
        color: '#123c70',
        fontWeight: 'bold',
        fontSize: 31,
        textAlign: 'center',
    },
    presented: {
        marginTop: 15,
        color: '#64748b',
        fontSize: 11,
        letterSpacing: 0.5,
    },
    studentName: {
        marginTop: 5,
        maxWidth: '90%',
        color: '#202b3c',
        fontWeight: 'bold',
        fontSize: 27,
        textAlign: 'center',
    },
    ornament: {
        width: 85,
        height: 2,
        marginTop: 11,
        backgroundColor: '#d8b66a',
    },
    description: {
        maxWidth: 560,
        marginTop: 11,
        color: '#475569',
        fontSize: 11,
        lineHeight: 1.6,
        textAlign: 'center',
    },
    footer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingTop: 9,
        borderTopWidth: 1,
        borderTopColor: '#e6eaf0',
    },
    signatory: {
        width: '100%',
        alignItems: 'center',
    },
    signature: {
        width: 100,
        height: 35,
        objectFit: 'contain',
    },
    signatoryName: {
        marginTop: 2,
        color: '#123c70',
        fontSize: 10,
        fontWeight: 'bold',
    },
    signatoryRole: {
        marginTop: 2,
        color: '#64748b',
        fontSize: 8,
    },
    signatures: {
        width: '65%',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    issuance: {
        alignItems: 'flex-end',
        paddingBottom: 4,
    },
    dateLabel: {
        color: '#64748b',
        fontSize: 8,
    },
    date: {
        marginTop: 4,
        color: '#123c70',
        fontSize: 9,
        fontWeight: 'bold',
    },
    legal: {
        maxWidth: 245,
        marginTop: 6,
        color: '#94a3b8',
        fontSize: 7,
        lineHeight: 1.4,
        textAlign: 'right',
    },
});

export default function AcademicCertificateDocument({
    name,
    logoUrl,
    cofoundersSignatureUrl,
    issuedDate,
}) {
    return (
        <Document
            title={`Certificat de remerciement - ${name || 'Étudiant ESTT'}`}
            author="ESTT Community"
            subject="Remerciement pour l’utilisation d’ESTT Community"
        >
            <Page size="A4" orientation="landscape" style={styles.page}>
                <View style={styles.frame}>
                    <View style={styles.innerFrame} />
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <Image src={logoUrl} alt="Logo ESTT Community" style={styles.logo} />
                        </View>

                        <View style={styles.award}>
                            <Text style={styles.eyebrow}>AVEC GRATITUDE POUR VOTRE CONFIANCE</Text>
                            <Text style={styles.title}>Merci pour votre parcours</Text>
                            <Text style={styles.presented}>est décerné à</Text>
                            <Text style={styles.studentName}>{name || 'Étudiant ESTT'}</Text>
                            <View style={styles.ornament} />
                            <Text style={styles.description}>
                                Merci d’avoir utilisé ESTT Community tout au long de votre parcours.
                                Toute l’équipe vous souhaite le meilleur et beaucoup de belles réussites pour la suite de votre chemin.
                            </Text>
                        </View>

                        <View style={styles.footer}>
                            <View style={styles.signatures}>
                                <View style={styles.signatory}>
                                    <Image src={cofoundersSignatureUrl} alt="Signatures des co-fondateurs" style={styles.signature} />
                                    <Text style={styles.signatoryName}>Abdelhakim Sahifa · Wail Ktitu · Anas Basraoui</Text>
                                    <Text style={styles.signatoryRole}>Co-fondateurs de la plateforme</Text>
                                </View>
                            </View>
                            <View style={styles.issuance}>
                                <Text style={styles.dateLabel}>DÉLIVRÉ LE</Text>
                                <Text style={styles.date}>{issuedDate}</Text>
                                <Text style={styles.legal}>
                                    Avec les remerciements des trois co-fondateurs d’ESTT Community.
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </Page>
        </Document>
    );
}
