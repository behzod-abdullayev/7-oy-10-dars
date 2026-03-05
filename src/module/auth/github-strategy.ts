import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-github2";
@Injectable()
export class GIthubStrategy extends PassportStrategy(Strategy, "github") {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.get<string>("GITHUB_CLIENT_ID")!,
            clientSecret: configService.get<string>("GITHUB_CLIENT_SECRET")!,
            callbackURL: `http://localhost:4001/auth/github/callback`,
            scope: ["user: email"]
        })
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: Function): Promise<any> {
        try {
            const {emails, photos, username} = profile

            const user = {

                username,
                email: emails?.[0]?.value || null,
                firstName: profile.displayName,
                profilePicture: photos[0]?.value || "",
                accessToken
            }
           done(null, user)
        } catch (error) {
            done(error, null)
        }
    }
} 
