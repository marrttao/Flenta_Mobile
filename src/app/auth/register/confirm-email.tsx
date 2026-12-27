import { ApplyOtpScreen } from '@/features/auth/screens/Otp/ApplyOtpScreen';



function RegisterConfirmEmail()
{
    return <ApplyOtpScreen mode="registration" channel="email" nextRoute="/kyc/personal-details"/>;
}



export default RegisterConfirmEmail;