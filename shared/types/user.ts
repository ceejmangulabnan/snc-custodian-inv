export interface StrapiRole {
    id: number
    name: string
    type: string
}

export interface StrapiUser {
    id: number
    username?: string
    email?: string
    confirmed?: boolean
    blocked?: boolean
    role?: StrapiRole
}

export interface UserForm {
    username: string
    email: string
    password: string
    roleId: number | undefined
    confirmed: boolean
    blocked: boolean
}
