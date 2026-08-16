import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";

export type CvData = {
  fullName: string;
  headline: string | null;
  careerObjective: string | null;
  email: string;
  phone: string | null;
  presentAddress: string | null;
  expectedSalaryMin: number | null;
  expectedSalaryMax: number | null;
  salaryNegotiable: boolean;
  educations: {
    level: string;
    institution: string;
    boardOrUniversity: string | null;
    result: string | null;
    passingYear: number | null;
  }[];
  workExperiences: {
    company: string;
    designation: string;
    startDate: string;
    endDate: string | null;
    currentlyWorking: boolean;
    responsibilities: string | null;
  }[];
  skills: { name: string; proficiency: string; yearsOfExperience: number | null }[];
  languages: {
    language: string;
    reading: string;
    writing: string;
    speaking: string;
    listening: string;
  }[];
};

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica" },
  name: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  headline: { fontSize: 12, color: "#444", marginBottom: 6 },
  contact: { fontSize: 9, color: "#555", marginBottom: 14 },
  section: { marginBottom: 12 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    borderBottom: "1 solid #ccc",
    paddingBottom: 2,
  },
  itemTitle: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  itemSubtitle: { color: "#555", fontSize: 9, marginBottom: 2 },
  itemBody: { fontSize: 9.5, marginBottom: 8, lineHeight: 1.4 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: {
    fontSize: 9,
    backgroundColor: "#f0f0f0",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 3,
    marginRight: 4,
    marginBottom: 4,
  },
});

function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
}

function CvDocument({ data }: { data: CvData }) {
  const salaryLine =
    data.expectedSalaryMin || data.expectedSalaryMax
      ? `Expected salary: ${data.expectedSalaryMin ?? "-"} - ${data.expectedSalaryMax ?? "-"} BDT/month${
          data.salaryNegotiable ? " (negotiable)" : ""
        }`
      : null;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{data.fullName}</Text>
        {data.headline && <Text style={styles.headline}>{data.headline}</Text>}
        <Text style={styles.contact}>
          {[data.email, data.phone, data.presentAddress].filter(Boolean).join("  ·  ")}
        </Text>

        {data.careerObjective && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Career Objective</Text>
            <Text style={styles.itemBody}>{data.careerObjective}</Text>
          </View>
        )}

        {data.workExperiences.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            {data.workExperiences.map((e, i) => (
              <View key={i} wrap={false}>
                <Text style={styles.itemTitle}>
                  {e.designation} · {e.company}
                </Text>
                <Text style={styles.itemSubtitle}>
                  {formatDate(e.startDate)} — {e.currentlyWorking ? "Present" : formatDate(e.endDate)}
                </Text>
                {e.responsibilities && <Text style={styles.itemBody}>{e.responsibilities}</Text>}
              </View>
            ))}
          </View>
        )}

        {data.educations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.educations.map((ed, i) => (
              <View key={i} wrap={false}>
                <Text style={styles.itemTitle}>
                  {ed.level} · {ed.institution}
                </Text>
                <Text style={styles.itemSubtitle}>
                  {[ed.boardOrUniversity, ed.result, ed.passingYear?.toString()]
                    .filter(Boolean)
                    .join("  ·  ")}
                </Text>
              </View>
            ))}
          </View>
        )}

        {data.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.row}>
              {data.skills.map((s, i) => (
                <Text key={i} style={styles.pill}>
                  {s.name} ({s.proficiency.toLowerCase()})
                </Text>
              ))}
            </View>
          </View>
        )}

        {data.languages.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Languages</Text>
            {data.languages.map((l, i) => (
              <Text key={i} style={styles.itemBody}>
                {l.language}: reading {l.reading.toLowerCase()}, writing {l.writing.toLowerCase()},
                speaking {l.speaking.toLowerCase()}, listening {l.listening.toLowerCase()}
              </Text>
            ))}
          </View>
        )}

        {salaryLine && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Compensation</Text>
            <Text style={styles.itemBody}>{salaryLine}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

export async function generateCvPdf(data: CvData): Promise<Buffer> {
  return renderToBuffer(<CvDocument data={data} />);
}
