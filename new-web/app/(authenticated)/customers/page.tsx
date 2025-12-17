import { CustomersPage } from "@/components/CustomersPage";
import { PageWrapper } from "@/components/PageWrapper";

export default function Page() {
  return (
    <PageWrapper pageKey="customers">
      <CustomersPage />
    </PageWrapper>
  );
}
