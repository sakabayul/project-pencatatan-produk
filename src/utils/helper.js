import dayjs from 'dayjs'

export const parseDate = (value) => {
  return dayjs(value?.toDate()).format("DD MMM YYYY")
}

export const parseHour = (value) => {
  return dayjs(value?.toDate()).format("HH:mm")
}

export const parseDateHour = (value) => {
  return dayjs(value?.toDate()).format("DD MMM YYYY, HH:mm")
}