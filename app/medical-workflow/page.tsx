import { SurveyForm } from "../survey-form";

export const dynamic = "force-static";

export const metadata = {
  title: "Оценка процесса медицинского приёма",
  description: "Короткий опрос о процессах проведения медицинского приёма.",
};

export default function MedicalWorkflowSurveyPage() {
  return <SurveyForm surveyKey="medical_workflow" />;
}
