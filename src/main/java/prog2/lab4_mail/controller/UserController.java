package prog2.lab4_mail.controller;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.DTO.UserRequestDto;
import prog2.lab4_mail.Service.UserService;
import prog2.lab4_mail.entity.User;
import java.util.List;

@RestController()
@RequestMapping("/user")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public  ResponseEntity<?>  addUser(@RequestBody UserRequestDto userDto) {
        return userService.addUser(userDto);
    }

    @PostMapping("/login")
    public  ResponseEntity<?> login(@RequestBody UserRequestDto userDto) {
        return userService.login(userDto);
    }

    @DeleteMapping("/deleteUser")
    public ResponseEntity<String> delete(@RequestBody Long userId) {
        return userService.delete(userId);
    }

    @GetMapping("/getAll")
    public List<User> getAll() {
        return userService.getAll();
    }

}