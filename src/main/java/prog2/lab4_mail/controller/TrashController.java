package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import prog2.lab4_mail.Service.TrashService;

@RestController("trash")
public class TrashController {
    @Autowired
    private TrashService trashService;

    @PostMapping("/moveToTrash/{userId}")
    public ResponseEntity<?> moveToTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return trashService.moveToTrash(userId,mailId);
    }
    @PostMapping("/restoreFromTrash/{userId}")
    public ResponseEntity<?> restoreFromTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return trashService.restoreFromTrash(userId,mailId);
    }
}
