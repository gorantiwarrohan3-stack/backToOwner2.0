import { Redirect } from 'expo-router';

/** The Report tab never shows a plain screen: it opens the Found / Lost choice. */
export default function ReportTab() {
  return <Redirect href="/report-choice" />;
}
