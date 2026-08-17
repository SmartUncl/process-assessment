import { SurveyForm } from "../survey-form";

export const dynamic = "force-static";

export const metadata = {
  title: "Оценка работы с клиентскими коммуникациями",
  description: "Короткий опрос о процессах общения с клиентами.",
};

export default function ClientCommunicationsSurveyPage() {
  return <SurveyForm surveyKey="client_communications" />;
}
