export type ChangeRequest = {
    id : number
    key : string
    value : string
    status: string
}

export let changeRequests : ChangeRequest[] = [];