import { ApplyOtpScreen } from '@/features/auth/screens/Otp/ApplyOtpScreen';



function RegisterConfirmEmail()
{
    return <ApplyOtpScreen mode="registration" channel="email" autoSend nextRoute="/auth/register/confirm-phone"/>;
}



export default RegisterConfirmEmail;