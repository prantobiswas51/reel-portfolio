// The words and images on the Home page. Edit this file to change the page.
// Images live in apps/web/public/home.

export const profile = {
  name: 'Pranto Biswas',
  title: 'Full-Stack Developer & IoT Engineer',
  intro:
    "Transforming ideas into stunning digital experiences, from design to development. Let's create something extraordinary together.",
  photo: '/home/profile.png',
  email: 'prantobd320@gmail.com',
}

export const links = [
  { label: 'GitHub', href: 'https://github.com/prantobiswas51' },
  { label: 'Facebook', href: 'https://www.facebook.com/prantobd320/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/prantobd320/' },
  { label: 'YouTube', href: 'https://www.youtube.com/techland360' },
  { label: 'Upwork', href: 'https://www.upwork.com/freelancers/prantobiswasdev' },
  { label: 'Fiverr', href: 'https://www.fiverr.com/users/sanjoy320' },
]

export const facts = [
  {
    title: 'Languages I speak',
    text: 'HTML5, CSS3, SCSS, SASS, PHP, Laravel, Vanilla JS, Vue.js, jQuery, Tailwind CSS, Bootstrap',
  },
  { title: 'CMS I work on', text: 'WordPress, Laravel, Shopify, Webflow, Typedream' },
  {
    title: 'Profession',
    text: 'Full-Stack Developer, Laravel Developer, IoT Developer, Embedded Systems Developer',
  },
  {
    title: 'Other skills',
    text: 'Linux Server Administration, VPS & Hosting Management, Git Version Control, Electronics Prototyping, PCB Development, 3D Printing',
  },
]

export const services = [
  {
    title: 'Web Design',
    image: '/home/services/web-design.jpg',
    text: 'Get a design for your website or design your website with our help. This category includes WordPress design like Elementor, Newspaper (TagDiv Composer) etc designs too. Hire us for any website design jobs.',
  },
  {
    title: 'Web Development',
    image: '/home/services/web-development.png',
    text: "Develop your website's functionality through us. It could be custom coding or functionality that could be gained through plugins or themes.",
  },
  {
    title: 'WordPress Debugging',
    image: '/home/services/wp-debugging.png',
    text: 'Debug or remove virus from your website with our help. We fix any design or functionality related issues. Removing malware from a website is also included in this category.',
  },
  {
    title: 'WordPress Plugin Development',
    image: '/home/services/wp-plugin.png',
    text: "We develop custom plugins to enhance your website's functionality. Have a chat with us to understand if you need it or not!",
  },
  {
    title: 'Laravel Developer',
    image: '/home/services/laravel.png',
    text: 'Develop your website with the Laravel framework and enjoy its awesome services. If you want a fully custom website then you can choose Laravel to build one.',
  },
  {
    title: 'IoT & Embedded Systems Development',
    image: '/home/services/iot.jpg',
    text: 'Design and develop IoT devices using ESP32, Arduino and custom electronics. From firmware development and wireless communication to sensor integration, automation and cloud connectivity.',
  },
]

export const iotPhotos = [
  { src: '/home/iot/iot-1.jpg', alt: 'AC dimmer prototype' },
  { src: '/home/iot/iot-2.jpg', alt: 'Smart lamps' },
  { src: '/home/iot/iot-3.jpg', alt: '3S battery management system' },
  { src: '/home/iot/iot-4.jpg', alt: 'UPS board' },
  { src: '/home/iot/iot-5.jpg', alt: 'Custom transmitter and receiver remote' },
  { src: '/home/iot/iot-6.jpg', alt: 'Power supply' },
  { src: '/home/iot/iot-7.jpg', alt: 'Raspberry Pi project' },
  { src: '/home/iot/iot-8.png', alt: '3D view of an AC dimmer PCB' },
]

export const youtubeVideos = [
  { id: 'fQBu9r1ubt8', title: 'Arduino Nano Wired Game Controller', note: 'ESP32 & Arduino Project' },
  { id: 'qja3eL1W9uY', title: 'ESP32 AC Dimmer & Light Controller', note: 'ESP32 & Arduino Project' },
]

export const reviews = Array.from({ length: 9 }, (_, i) => `/home/reviews/review${i + 1}.png`)
