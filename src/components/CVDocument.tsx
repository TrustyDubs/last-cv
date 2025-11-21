import React from 'react';
import { Page, Text, View, Document, StyleSheet, Link } from '@react-pdf/renderer';
import { CVData, WorkExperienceItem, EducationItem, ProjectItem, VolunteeringItem, ContactItem, CertificationItem, AwardItem, FeatureItem, SpeakingItem, WritingItem, ExhibitionItem, SkillItem } from '@/types/cv';
import { formatDateRange } from '@/lib/dateUtils';

// Define styles for the PDF document
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center', // Center the wrapper Views
  },
  name: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
    lineHeight: 1.2, // Add specific line height for the large font
  },
  byline: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 4,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    paddingBottom: 3,
    textTransform: 'uppercase',
  },
  item: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start', // Align to top to handle wrapped titles gracefully
  },
  itemTitleWrapper: {
    flex: 1,
    marginRight: 10, // Add space between title and date
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Helvetica-Bold',
  },
  itemSubTitle: {
    fontSize: 11,
    color: '#555555',
  },
  itemDate: {
    fontSize: 10,
    color: '#555555',
  },
  itemDescription: {
    marginTop: 5,
    textAlign: 'justify',
  },
  description: {
    fontSize: 10,
    marginTop: 4,
  },
  link: {
    color: 'blue',
    textDecoration: 'underline',
  },
  contactContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  contactItem: {
    flexDirection: 'row',
    fontSize: 10,
    marginRight: 10,
  }
});

// Helper function to convert 'Title Case' to 'camelCase'
const toCamelCase = (str: string) => {
  if (!str) return '';
  const parts = str.split(' ');
  return parts[0].toLowerCase() + parts.slice(1).join('');
};

const DescriptionWithLinks: React.FC<{ text: string | undefined }> = ({ text }) => {
  if (!text) return null;

  // Regex to find markdown-style links: [text](url)
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);

  return (
    <Text style={styles.description}>
      {parts.map((part, index) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (match) {
          const linkText = match[1];
          const url = match[2];
          return (
            <Link key={index} src={url} style={styles.link}>
              {linkText}
            </Link>
          );
        }
        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const renderSection = (key: string, title: string, cvData: CVData) => {
  const data = cvData[key as keyof CVData];
  if (!data || (Array.isArray(data) && data.length === 0)) {
    return null;
  }
  switch (key) {
    case 'workExperience':
      return (
        <Section key={key} title={title}>
          {cvData.workExperience.map((item: WorkExperienceItem) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleWrapper}>
                  <Text style={styles.itemTitle}>{item.title} at {item.company}</Text>
                </View>
                <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
              </View>
              <Text style={styles.itemSubTitle}>{item.location}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
            </View>
          ))}
        </Section>
      );
    case 'education':
      return (
        <Section key={key} title={title}>
          {cvData.education.map((item: EducationItem) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleWrapper}>
                  <Text style={styles.itemTitle}>{item.degree} - {item.school}</Text>
                </View>
                <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
              </View>
              <Text style={styles.itemSubTitle}>{item.location}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
            </View>
          ))}
        </Section>
      );
    case 'projects':
      return (
        <Section key={key} title={title}>
          {cvData.projects.map((item: ProjectItem) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleWrapper}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                </View>
                <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
              </View>
              <Text style={styles.itemSubTitle}>{item.company}</Text>
              <DescriptionWithLinks text={item.description} />
            </View>
          ))}
        </Section>
      );
    case 'sideProjects':
        return (
          <Section key={key} title={title}>
            {cvData.sideProjects.map((item: ProjectItem) => (
              <View key={item.id} style={styles.item}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                </View>
                <Text style={styles.itemSubTitle}>{item.company}</Text>
                <DescriptionWithLinks text={item.description} />
              </View>
            ))}
          </Section>
        );
    case 'volunteering':
      return (
        <Section key={key} title={title}>
          {cvData.volunteering.map((item: VolunteeringItem) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleWrapper}>
                  <Text style={styles.itemTitle}>{item.title} - {item.organization}</Text>
                </View>
                <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
              </View>
              <Text style={styles.itemSubTitle}>{item.location}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
            </View>
          ))}
        </Section>
      );
    case 'contact':
      return (
        <Section key={key} title={title}>
          <View style={styles.contactContainer}>
            {cvData.contact.map((item: ContactItem) => (
              <Text key={item.id} style={styles.contactItem}>
                <Text>{item.platform}: </Text>
                <Link src={item.url} style={styles.link}>
                  {item.handle}
                </Link>
              </Text>
            ))}
          </View>
        </Section>
      );
    case 'certifications':
      return (
        <Section key={key} title={title}>
          {cvData.certifications.map((item: CertificationItem) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleWrapper}>
                  <Text style={styles.itemTitle}>{item.name} - {item.organization}</Text>
                </View>
                <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
              </View>
              {item.url && <Link src={item.url} style={styles.link}>{item.url}</Link>}
              <DescriptionWithLinks text={item.description} />
            </View>
          ))}
        </Section>
      );
    case 'awards':
        return (
            <Section key={key} title={title}>
                {cvData.awards.map((item: AwardItem) => (
                    <View key={item.id} style={styles.item}>
                        <View style={styles.itemHeader}>
                            <View style={styles.itemTitleWrapper}>
                                <Text style={styles.itemTitle}>{item.title} - {item.presenter}</Text>
                            </View>
                            <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                        </View>
                        <DescriptionWithLinks text={item.description} />
                    </View>
                ))}
            </Section>
        );
    case 'features':
        return (
            <Section key={key} title={title}>
                {cvData.features.map((item: FeatureItem) => (
                    <View key={item.id} style={styles.item}>
                        <View style={styles.itemHeader}>
                            <View style={styles.itemTitleWrapper}>
                                <Text style={styles.itemTitle}>{item.title} - {item.publisher}</Text>
                            </View>
                            <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                        </View>
                        <DescriptionWithLinks text={item.description} />
                    </View>
                ))}
            </Section>
        );
    case 'speaking':
        return (
            <Section key={key} title={title}>
                {cvData.speaking.map((item: SpeakingItem) => (
                    <View key={item.id} style={styles.item}>
                        <View style={styles.itemHeader}>
                            <View style={styles.itemTitleWrapper}>
                                <Text style={styles.itemTitle}>{item.title} at {item.event}</Text>
                            </View>
                            <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                        </View>
                        <Text style={styles.itemSubTitle}>{item.location}</Text>
                        <DescriptionWithLinks text={item.description} />
                    </View>
                ))}
            </Section>
        );
    case 'writing':
        return (
            <Section key={key} title={title}>
                {cvData.writing.map((item: WritingItem) => (
                    <View key={item.id} style={styles.item}>
                        <View style={styles.itemHeader}>
                            <View style={styles.itemTitleWrapper}>
                                <Text style={styles.itemTitle}>{item.title} - {item.publisher}</Text>
                            </View>
                            <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                        </View>
                        <DescriptionWithLinks text={item.description} />
                    </View>
                ))}
            </Section>
        );
    case 'exhibitions':
        return (
            <Section key={key} title={title}>
                {cvData.exhibitions.map((item: ExhibitionItem) => (
                    <View key={item.id} style={styles.item}>
                        <View style={styles.itemHeader}>
                            <View style={styles.itemTitleWrapper}>
                                <Text style={styles.itemTitle}>{item.title} at {item.venue}</Text>
                            </View>
                            <Text style={styles.itemDate}>{formatDateRange(item.startDate, item.endDate, item.year)}</Text>
                        </View>
                        <Text style={styles.itemSubTitle}>{item.location}</Text>
                        <DescriptionWithLinks text={item.description} />
                    </View>
                ))}
            </Section>
        );
    case 'skills':
        return (
            <Section key={key} title={title}>
              <View style={styles.contactContainer}>
                <Text style={styles.description}>
                    {cvData.skills.map((skill: SkillItem) => skill.name).join(', ')}
                </Text>
              </View>
            </Section>
        );
    default:
      return null;
  }
};

interface CVDocumentProps {
  cvData: CVData;
}

const CVDocument: React.FC<CVDocumentProps> = ({ cvData }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {cvData.general && (
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{cvData.general.displayName}</Text>
          </View>
          {cvData.general.byline && (
            <View>
              <Text style={styles.byline}>{cvData.general.byline}</Text>
            </View>
          )}
        </View>
      )}
      {cvData.general.sectionOrder.map(sectionKey => {
        // Normalize the key from 'Title Case' to 'camelCase' for the switch statement
        const normalizedKey = toCamelCase(sectionKey);
        // Pass both the normalized key for logic and the original key for the title
        return renderSection(normalizedKey, sectionKey, cvData);
      })}
    </Page>
  </Document>
);

export default CVDocument;
