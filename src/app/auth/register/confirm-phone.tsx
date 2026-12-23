import { ApplyOtpScreen } from '@/features/auth/screens/Otp/ApplyOtpScreen';



function RegisterConfirmPhone()
{
    return <ApplyOtpScreen mode="registration" channel="phone" autoSend nextRoute="/banking"/>;
}



export default RegisterConfirmPhone;