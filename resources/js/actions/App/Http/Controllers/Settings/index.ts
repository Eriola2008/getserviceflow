import ProfileController from './ProfileController';
import SecurityController from './SecurityController';
import MailTestController from './MailTestController';

const Settings = {
    ProfileController: Object.assign(ProfileController, ProfileController),
    SecurityController: Object.assign(SecurityController, SecurityController),
    MailTestController: Object.assign(MailTestController, MailTestController),
};

export default Settings;
