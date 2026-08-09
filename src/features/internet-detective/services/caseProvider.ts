import { InvestigationCase } from '../types';

export const CURATED_CASES: InvestigationCase[] = [
  {
    id: 'case_dyn_mirai_2016',
    title: 'The 2016 Dyn DNS Cyberattack & Mirai Botnet',
    premise:
      'On October 21, 2016, a massive distributed denial-of-service (DDoS) attack struck Dyn (a major DNS infrastructure provider), rendering Twitter, Netflix, Reddit, and Spotify inaccessible across North America and Europe. Initial media reports speculated state-sponsored cyber warfare.',
    investigationQuestion:
      'Was the Oct 21 Dyn outage caused by a nation-state APT group executing advanced zero-day exploits, or by an automated Mirai IoT botnet built for Minecraft gaming server disruption?',
    category: 'CYBERSECURITY',
    difficulty: 'MEDIUM',
    knownInformation: [
      'Dyn experienced two distinct attack waves at 11:10 UTC and 16:20 UTC.',
      'Attack traffic reached an estimated 1.2 Terabits per second (Tbps).',
      'Thousands of consumer IP cameras and DVRs were infected.',
    ],
    unknownInformation: [
      'The initial motivation of the botnet operators.',
      'Whether state actors purchased access to the botnet or if amateur actors executed the flood.',
    ],
    sources: [
      {
        id: 'src_dyn_official',
        name: 'Dyn Official Technical Incident Statement',
        domain: 'dyn.com',
        url: 'https://archive.org/details/dyn-statement-oct-2016',
        sourceType: 'PRIMARY_OFFICIAL',
        reliabilityContext: 'Primary infrastructure provider incident telemetry and log analysis.',
      },
      {
        id: 'src_krebs_security',
        name: 'KrebsOnSecurity Technical Analysis',
        domain: 'krebsonsecurity.com',
        url: 'https://krebsonsecurity.com/2016/10/hacked-cameras-dvrs-powered-todays-massive-ddos/',
        sourceType: 'INDEPENDENT_REPORTING',
        reliabilityContext: 'Independent investigative cybersecurity journalist who analyzed Mirai source code leaks.',
      },
      {
        id: 'src_us_cert',
        name: 'US-CERT Alert TA16-288A',
        domain: 'us-cert.cisa.gov',
        url: 'https://www.cisa.gov/uscert/ncas/alerts/TA16-288A',
        sourceType: 'PRIMARY_OFFICIAL',
        reliabilityContext: 'Official government cybersecurity advisory analyzing Mirai malware indicators.',
      },
      {
        id: 'src_tech_news_media',
        name: 'Initial Morning Breaking News Broadcast',
        domain: 'technews.example',
        url: 'https://example.com/breaking-dyn-cyber-warfare',
        sourceType: 'OPINION_COMMENTARY',
        reliabilityContext: 'Secondary media coverage published during the active outage before technical forensics.',
      },
    ],
    evidenceList: [
      {
        id: 'ev_01',
        sourceId: 'src_dyn_official',
        sourceName: 'Dyn Official Incident Statement',
        title: 'TCP SYN & UDP Packet Reflection Telemetry',
        url: 'https://archive.org/details/dyn-statement-oct-2016',
        publishedAt: '2016-10-22',
        retrievedAt: '2016-10-23',
        claim: 'Dyn DNS servers were targeted by tens of millions of discrete IP addresses generating recursive TCP SYN and UDP floods over port 53.',
        excerpt: 'Our network telemetry observed recursive DNS query floods originating from millions of compromised endpoint devices executing Mirai botnet commands.',
        evidenceType: 'TECHNICAL_LOG',
      },
      {
        id: 'ev_02',
        sourceId: 'src_krebs_security',
        sourceName: 'KrebsOnSecurity Technical Analysis',
        title: 'Mirai Source Code Leak & Telnet Default Credential Scanner',
        url: 'https://krebsonsecurity.com/2016/10/hacked-cameras-dvrs-powered-todays-massive-ddos/',
        publishedAt: '2016-10-21',
        retrievedAt: '2016-10-22',
        claim: 'Mirai malware scans public IPv4 ranges for IoT devices with default Telnet passwords (e.g. admin/123456 or root/xc3511).',
        excerpt: 'The Mirai source code leaked on GitHub reveals a list of 60 default username/password pairs used to harvest unpatched IP security cameras and DVRs.',
        evidenceType: 'DOCUMENTARY',
      },
      {
        id: 'ev_03',
        sourceId: 'src_us_cert',
        sourceName: 'US-CERT Alert TA16-288A',
        title: 'CISA Forensic Malware Analysis',
        url: 'https://www.cisa.gov/uscert/ncas/alerts/TA16-288A',
        publishedAt: '2016-10-24',
        retrievedAt: '2016-10-25',
        claim: 'Mirai endpoints execute automated DDoS commands targeting specified IP targets without requiring zero-day exploits.',
        excerpt: 'Forensic samples confirm Mirai operates as an automated C2 botnet. Attack vectors rely exclusively on weak device credentials rather than zero-day vulnerabilities.',
        evidenceType: 'REPORT',
      },
      {
        id: 'ev_04',
        sourceId: 'src_tech_news_media',
        sourceName: 'Initial Morning Breaking News Broadcast',
        title: 'Speculative Media Coverage of State-Sponsored APT Group',
        url: 'https://example.com/breaking-dyn-cyber-warfare',
        publishedAt: '2016-10-21',
        retrievedAt: '2016-10-21',
        claim: 'Anonymous intelligence sources speculate the attack was executed by a sophisticated nation-state actor testing internet backbone vulnerabilities.',
        excerpt: 'Industry commentators suggest the sheer scale of the outage indicates a state-sponsored offensive threat actor executing advanced cyber warfare tactics.',
        evidenceType: 'STATEMENT',
      },
    ],
    timeline: [
      {
        id: 'tm_01',
        date: '2016-10-21 11:10 UTC',
        eventTitle: 'First Attack Wave Begins',
        description: 'Dyn DNS infrastructure experiences massive TCP SYN flood targeting US East Coast resolvers.',
        sourceId: 'src_dyn_official',
      },
      {
        id: 'tm_02',
        date: '2016-10-21 13:20 UTC',
        eventTitle: 'First Attack Wave Mitigated',
        description: 'Services restored temporarily through Anycast traffic rerouting.',
        sourceId: 'src_dyn_official',
      },
      {
        id: 'tm_03',
        date: '2016-10-21 16:20 UTC',
        eventTitle: 'Second Volumetric Wave',
        description: 'Global Mirai C2 botnet launches secondary query flood, disrupting European resolvers.',
        sourceId: 'src_dyn_official',
      },
      {
        id: 'tm_04',
        date: '2016-10-22',
        eventTitle: 'Mirai Botnet Attribution Confirmed',
        description: 'US-CERT and independent researchers verify IoT Telnet brute-force attribution.',
        sourceId: 'src_us_cert',
      },
    ],
    hypotheses: [
      {
        id: 'hyp_a',
        title: 'Hypothesis A: Nation-State APT Cyber Warfare Operation',
        premise: 'The Dyn attack was executed by a sophisticated state actor using zero-day exploits to disrupt western communications.',
      },
      {
        id: 'hyp_b',
        title: 'Hypothesis B: Mirai IoT Botnet Exploiting Weak Default Credentials',
        premise: 'The attack was executed by an automated Mirai botnet harvesting unpatched consumer cameras/DVRs via weak default Telnet passwords for gaming server disruption.',
      },
      {
        id: 'hyp_c',
        title: 'Hypothesis C: Internal BGP Routing Misconfiguration',
        premise: 'The outage was caused by an internal BGP routing loop rather than external malicious traffic.',
      },
    ],
  },
  {
    id: 'case_y2k_bug_1999',
    title: 'The Y2K Bug Crisis: Media Panic vs System Mitigation',
    premise:
      'As midnight approached on December 31, 1999, global headlines warned that two-digit year representations ("99" -> "00") would cause power grid collapses, plane crashes, and banking system failures.',
    investigationQuestion:
      'Was the Y2K bug a media-manufactured hoax or a real software engineering threat successfully averted through billions of dollars in preemptive code remediation?',
    category: 'TECH_HISTORY',
    difficulty: 'EASY',
    knownInformation: [
      'Legacy COBOL and Fortran code used 2-digit years to save limited memory.',
      'Jan 1, 2000 arrived with minimal major technological disruptions.',
      'Governments spent an estimated $300B globally on software audits between 1996 and 1999.',
    ],
    unknownInformation: ['How many unpatched systems would have failed without preemptive remediation.'],
    sources: [
      {
        id: 'src_ieee_y2k',
        name: 'IEEE Computer Society Y2K Retrospective',
        domain: 'computer.org',
        url: 'https://www.computer.org/csdl/journal/co/2000/01/r1004/13rRUxA7TFA',
        sourceType: 'PRIMARY_OFFICIAL',
        reliabilityContext: 'Peer-reviewed computer science association technical report.',
      },
      {
        id: 'src_us_senate_y2k',
        name: 'US Senate Special Committee Final Y2K Report',
        domain: 'senate.gov',
        url: 'https://www.senate.gov/y2k-report-1999',
        sourceType: 'PRIMARY_OFFICIAL',
        reliabilityContext: 'Government oversight report auditing critical infrastructure readiness.',
      },
    ],
    evidenceList: [
      {
        id: 'ev_y2k_01',
        sourceId: 'src_ieee_y2k',
        sourceName: 'IEEE Computer Society Report',
        title: 'COBOL 2-Digit Date Representation Analysis',
        url: 'https://www.computer.org',
        publishedAt: '2000-01-15',
        retrievedAt: '2000-01-20',
        claim: 'Legacy financial software evaluated "00" as 1900 rather than 2000, miscalculating interest and date differences.',
        excerpt: 'Code audits revealed millions of active mainframes using 2-digit date fields. Unpatched systems generated negative date differences resulting in execution crashes.',
        evidenceType: 'TECHNICAL_LOG',
      },
      {
        id: 'ev_y2k_02',
        sourceId: 'src_us_senate_y2k',
        sourceName: 'US Senate Special Committee Report',
        title: 'Global Infrastructure Remediation Audit',
        url: 'https://www.senate.gov',
        publishedAt: '1999-12-10',
        retrievedAt: '1999-12-15',
        claim: 'Thousands of software engineers updated mission-critical code between 1997 and 1999 to replace 2-digit year fields.',
        excerpt: 'The absence of catastrophic failure on Jan 1 was the direct outcome of exhaustive software remediation efforts rather than an absence of technical risk.',
        evidenceType: 'REPORT',
      },
    ],
    timeline: [
      {
        id: 'tm_y2k_01',
        date: '1996-05-01',
        eventTitle: 'First National Y2K Risk Advisories',
        description: 'Computer scientists warn governments of 2-digit date rollover risks.',
        sourceId: 'src_ieee_y2k',
      },
      {
        id: 'tm_y2k_02',
        date: '1999-12-31 23:59',
        eventTitle: 'Millennium Date Rollover',
        description: 'Global systems transition to 2000 with minor isolated glitches.',
        sourceId: 'src_us_senate_y2k',
      },
    ],
    hypotheses: [
      {
        id: 'hyp_y2k_a',
        title: 'Hypothesis A: Manufactured Media Hoax',
        premise: 'Y2K was an exaggerated media panic with no actual software risk.',
      },
      {
        id: 'hyp_y2k_b',
        title: 'Hypothesis B: Real Threat Averted by Software Engineering Effort',
        premise: 'Y2K was a genuine software defect whose catastrophic impacts were prevented by years of global code remediation.',
      },
    ],
  },
];

export class CaseProvider {
  public getAllCases(): InvestigationCase[] {
    return CURATED_CASES;
  }

  public getCaseById(id: string): InvestigationCase | undefined {
    return CURATED_CASES.find((c) => c.id === id);
  }
}

export const caseProvider = new CaseProvider();
