package prog2.lab4_mail.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import prog2.lab4_mail.Service.TrashService;

@RestController
@RequestMapping("/trash")
@CrossOrigin(origins = "http://localhost:4200")
public class TrashController {
    @Autowired
    private TrashService trashService;

    @GetMapping("/getTrash/{userId}")
    public ResponseEntity<?> getTrash(@PathVariable Long userId){
        return ResponseEntity.ok(trashService.getTrashMails(userId));
    }

    @PostMapping("/moveToTrash/{userId}")
    public ResponseEntity<?> moveToTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return trashService.moveToTrash(userId,mailId);
    }
    @PostMapping("/restoreFromTrash/{userId}")
    public ResponseEntity<?> restoreFromTrash(@PathVariable Long userId, @RequestBody Long mailId){
        return trashService.restoreFromTrash(userId,mailId);
    }
}
