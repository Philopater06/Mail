package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.UserRepository;

import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    public User addUser(UserRequestDto userDto) {
        User user = new User();
        user.setFullName(userDto.getFullName());
        user.setPassword(userDto.getPassword());
        user.setEmail(userDto.getEmailAddress());
        return userRepository.save(user);
    }

    public ResponseEntity<String> delete(@RequestBody Long userId) {
        userRepository.deleteById(userId);
        return ResponseEntity.ok("removed");
    }

    public List<User> getAll() {
        return userRepository.findAll();
    }


}
