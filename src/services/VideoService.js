import { reactive } from 'vue'

const VideoService = reactive({
  intro: '/media/intro.mp4',
  checkup: '/media/checkup.mp4',
  meeting: '/media/meeting.mp4',
  checkupPoster: 'checkup-poster.png', // 'https://lxmbucket.nyc3.cdn.digitaloceanspaces.com/checkup-poster.png',
  meetingPoster: 'meeting-poster.png', // 'https://lxmbucket.nyc3.cdn.digitaloceanspaces.com/meeting-poster.png',
  loaded: false,
  boot() {
    console.log('VideoService@boot')

    this.lazyLoad(this.checkupPoster)
    this.lazyLoad(this.meetingPoster)
  },
  lazyLoad(src) {
    const image = new Image()
    image.src = src
  }
})

export default VideoService
