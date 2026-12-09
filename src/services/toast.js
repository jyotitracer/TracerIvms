import { toastController } from '@ionic/vue';

export const showToast = async () => {
    // const toast = await toastController.create({
    //     message: 'No Internet Connection!',
    //     duration: 2000,
    //     position: 'middle',
    //     color: 'danger',
    //     buttons: [
    //       {
    //         text: 'Ok',
    //         role: 'cancel'
    //       }
    //     ]
    //   });
    //   toast.present();
};

export const showToastMessage = async (message, color = 'primary', duration = 2000) => {
  const toast = await toastController.create({
    message,
    duration,
    position: 'bottom',
    color,
  });
  await toast.present();
};

export const topshowToastMessage = async (message, color = 'primary', duration = 2000) => {
  const toast = await toastController.create({
    message,
    duration,
    position: 'top',
    color,
  });
  await toast.present();
};