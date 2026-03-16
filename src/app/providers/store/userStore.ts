import { makeAutoObservable } from "mobx"

class UserStore {
    _isAuth = false
    _user = {}
    _refreshToken = ''
    constructor() {
        makeAutoObservable(this)
    }

    setIsAuth(bool: boolean){
        this._isAuth = bool;
    }

    setUser(user: object){
        this._user = user
    }

    setToken(token: string){
        this._refreshToken = token;
    }
    
    get refreshToken(){
        return this._refreshToken
    }
    
    get isAuth() {
        return this._isAuth
    }

    get user() {
        return this._user
    }
}

export default new UserStore()