import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense>
      <div className="flex justify-center items-center mt-12">
        <SignIn />
      </div>
    </Suspense>
  );
}
