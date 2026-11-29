import axios from 'axios'

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response)
      return 'ارتباط با سرویس برقرار نشد. اتصال و اجرای سرویس را بررسی کنید و دوباره تلاش کنید.'
    if (error.response.status === 503)
      return 'سرویس موقتاً نتوانست تغییرات را ثبت کند. نوشتهٔ شما حفظ شده است؛ دوباره تلاش کنید.'
    if (error.response.status === 422)
      return 'اطلاعات فرم معتبر نیست. وضعیت و یادداشت را بررسی کنید.'
    if (error.response.status === 404) return 'درخواست موردنظر در سرویس پیدا نشد.'
  }
  return 'عملیات کامل نشد. دوباره تلاش کنید؛ در صورت ادامهٔ مشکل، سرویس را بررسی کنید.'
}
