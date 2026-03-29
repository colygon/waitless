import Link from "next/link";

export default async function PaymentSuccessPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;

  return (
    <div className="mx-auto max-w-lg flex flex-col items-center justify-center px-4 py-16 pb-20 text-center">
      <div className="mb-6 text-5xl">&#10003;</div>
      <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
      <p className="text-muted-foreground mb-6">
        Thanks for dining with us. We hope you enjoyed your meal!
      </p>
      <Link
        href={`/t/${tableId}`}
        className="text-sm text-muted-foreground hover:text-foreground underline"
      >
        Back to chat
      </Link>
    </div>
  );
}
