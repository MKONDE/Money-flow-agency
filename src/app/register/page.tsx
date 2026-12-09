import Link from "next/link";
import { CustomerRegistrationForm } from "./registration-form";

export default function CustomerRegistrationPage() {
  return <><section className="page-hero"><div className="container"><div className="section-kicker">CUSTOMER ACCESS</div><h1>Create your<br/><em>customer account.</em></h1><p>Register directly with Money Flow Agency. You do not need to apply as an agent.</p></div></section><section className="content-section"><div className="container form-shell"><CustomerRegistrationForm/><p className="form-note" style={{marginTop:18}}>Already registered? <Link className="text-link" href="/login">Sign in →</Link></p></div></section></>;
}
