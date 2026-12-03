import Container from "../components/Container";
import TrackOrderClient from "./TrackOrderClient";

export const metadata = { title: "Track your order | Brooklyn Hub" };

export default function TrackOrderPage() {
  return (
    <div className="py-5 pb-10">
      <Container>
        <TrackOrderClient />
      </Container>
    </div>
  );
}
