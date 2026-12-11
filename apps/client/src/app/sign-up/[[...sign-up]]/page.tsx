import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense>
      <div className="flex justify-center items-center mt-12">
        <SignUp />
      </div>
    </Suspense>
  );
}
