using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using backend.Models;
using backend.Data;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class EventsController : ControllerBase
{
    private readonly AppDbContext _context;

    public EventsController(AppDbContext context)
    {
        _context = context;
    }
    private Guid? GetUserIdFromClaims()
    {
        var claims = User.Claims.Select(c => $"{c.Type}: {c.Value}").ToList();
        Console.WriteLine($"All claims in GetUserIdFromClaims: {string.Join(", ", claims)}");

        var userIdClaims = User.FindAll(ClaimTypes.NameIdentifier); // http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier
        var userIdClaim = userIdClaims.FirstOrDefault(c => Guid.TryParse(c.Value, out _))?.Value;

        if (string.IsNullOrEmpty(userIdClaim))
        {
            Console.WriteLine("No valid 'nameid' claim found");
            return null;
        }

        if (Guid.TryParse(userIdClaim, out var userId))
        {
            Console.WriteLine($"UserId parsed: {userId}");
            return userId;
        }

        Console.WriteLine($"Failed to parse userId: {userIdClaim}");
        return null;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<object>>> GetEvents()
    {
        var events = await _context.Events
            .Include(e => e.Sport)
            .Select(e => new
            {
                eventId = e.EventId,
                eventName = e.EventName,
                sportId = e.SportId,
                sportName = e.Sport != null ? e.Sport.SportName : "Không xác định",
                location = e.Location,
                maxParticipants = e.MaxParticipants,
                matchFormat = e.MatchFormat,
                eventDate = e.EventDate,
                participants = e.Participants != null ? e.Participants.Select(p => p.UserId).ToList() : new List<Guid>(),
                organizerId = e.OrganizerId,
                status = e.Status
            })
            .ToListAsync();
        return Ok(events);
    }

    
    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetEvent(Guid id)
    {
        try
        {
            var evt = await _context.Events
                .Include(e => e.Sport)
                .Include(e => e.Participants)
                .ThenInclude(ep => ep.User)
                .FirstOrDefaultAsync(e => e.EventId == id);

            if (evt == null) return NotFound();

            return Ok(new
            {
                eventId = evt.EventId,
                eventName = evt.EventName,
                sportId = evt.SportId,
                sportName = evt.Sport != null ? evt.Sport.SportName : "Không xác định",
                location = evt.Location,
                maxParticipants = evt.MaxParticipants,
                matchFormat = evt.MatchFormat,
                eventDate = evt.EventDate,
                participants = evt.Participants != null 
                ? evt.Participants.Select(p => new ParticipantDto
                    {
                        userId = p.UserId,
                        userName = p.User?.UserName ?? "Unknown"
                    }).ToList()
                : new List<ParticipantDto>(),
                organizerId = evt.OrganizerId,
                status = evt.Status
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Lỗi khi lấy chi tiết sự kiện.", error = ex.Message });
        }
    }
    public class ParticipantDto
    {
        public Guid userId { get; set; }
        public string? userName { get; set; }
    }

  
    [HttpPost]
    public async Task<ActionResult<Event>> CreateEvent([FromBody] EventDto eventDto)
    {
        if (eventDto == null)
        {
            return BadRequest(new { message = "Dữ liệu sự kiện không hợp lệ." });
        }

        // Kiểm tra dữ liệu
        if (string.IsNullOrEmpty(eventDto.EventName) || string.IsNullOrEmpty(eventDto.Location) || 
            string.IsNullOrEmpty(eventDto.MatchFormat) || string.IsNullOrEmpty(eventDto.Status))
        {
            return BadRequest(new { message = "Vui lòng nhập đầy đủ thông tin sự kiện." });
        }

        if (eventDto.MaxParticipants <= 0)
        {
            return BadRequest(new { message = "Số người tối đa phải lớn hơn 0." });
        }

        var userId = GetUserIdFromClaims();
        if (!userId.HasValue)
        {
            return Unauthorized(new { message = "Token không hợp lệ hoặc không chứa userId." });
        }

        var sport = await _context.Sports.FindAsync(eventDto.SportId);
        if (sport == null)
        {
            return BadRequest(new { message = "Môn thể thao không tồn tại." });
        }

        var evt = new Event
        {
            EventId = Guid.NewGuid(),
            EventName = eventDto.EventName,
            SportId = eventDto.SportId,
            Location = eventDto.Location,
            MaxParticipants = eventDto.MaxParticipants,
            MatchFormat = eventDto.MatchFormat,
            EventDate = eventDto.EventDate.HasValue ? eventDto.EventDate.Value : DateTime.UtcNow,
            OrganizerId = userId.Value,
            Status = eventDto.Status,
            Participants = new List<EventParticipant>()
        };

        try
        {
            _context.Events.Add(evt);
            await _context.SaveChangesAsync();
            return Ok(evt);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Lỗi khi lưu sự kiện.", error = ex.Message });
        }
    }

 
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateEvent(Guid id, [FromBody] EventDto eventDto)
    {
        var evt = await _context.Events.FindAsync(id);
        if (evt == null) return NotFound();

        var userId = GetUserIdFromClaims();
        if (!userId.HasValue) return Unauthorized(new { message = "Không tìm thấy thông tin người dùng trong token." });
        if (evt.OrganizerId != userId.Value) return Unauthorized(new { message = "Bạn không có quyền chỉnh sửa sự kiện này!" });

        if (eventDto == null || string.IsNullOrEmpty(eventDto.EventName) || string.IsNullOrEmpty(eventDto.Location) || 
            string.IsNullOrEmpty(eventDto.MatchFormat))
        {
            return BadRequest(new { message = "Vui lòng nhập đầy đủ thông tin sự kiện." });
        }

        if (eventDto.MaxParticipants <= 0)
        {
            return BadRequest(new { message = "Số người tối đa phải lớn hơn 0." });
        }

        evt.EventName = eventDto.EventName;
        evt.SportId = eventDto.SportId;
        evt.Location = eventDto.Location;
        evt.MaxParticipants = eventDto.MaxParticipants;
        evt.MatchFormat = eventDto.MatchFormat;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Cập nhật sự kiện thành công!" });
    }

    
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteEvent(Guid id)
    {
        var evt = await _context.Events.FindAsync(id);
        if (evt == null) return NotFound();

        var userId = GetUserIdFromClaims();
        if (!userId.HasValue) return Unauthorized(new { message = "Không tìm thấy thông tin người dùng trong token." });
        if (evt.OrganizerId != userId.Value) return Unauthorized(new { message = "Bạn không có quyền xóa sự kiện này!" });

        _context.Events.Remove(evt);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Xóa sự kiện thành công!" });
    }

    [HttpPost("{id}/join")]
    public async Task<ActionResult> JoinEvent(Guid id)
    {
        var evt = await _context.Events.Include(e => e.Participants).FirstOrDefaultAsync(e => e.EventId == id);
        if (evt == null) return NotFound();

        var userId = GetUserIdFromClaims();
        if (!userId.HasValue) return Unauthorized(new { message = "Không tìm thấy thông tin người dùng trong token." });

        if (evt.Participants != null && evt.Participants.Count >= evt.MaxParticipants)
            return BadRequest(new { message = "Sự kiện đã đủ người tham gia." });

        if (evt.Participants != null && evt.Participants.Any(p => p.UserId == userId))
            return BadRequest(new { message = "Bạn đã tham gia sự kiện này." });

        evt.Participants ??= new List<EventParticipant>();
        evt.Participants.Add(new EventParticipant { EventId = id, UserId = userId.Value });

        await _context.SaveChangesAsync();
        return Ok(new { message = "Tham gia sự kiện thành công!" });
    }

    [HttpPost("{id}/leave")]
    [Authorize]
    public async Task<ActionResult> LeaveEvent(Guid id)
    {
        var userId = GetUserIdFromClaims();
        if (!userId.HasValue)
            return Unauthorized(new { message = "Không tìm thấy thông tin người dùng trong token." });

        var participation = await _context.EventParticipants
            .FirstOrDefaultAsync(ep => ep.EventId == id && ep.UserId == userId.Value);

        if (participation == null)
            return BadRequest(new { message = "Bạn chưa tham gia sự kiện này." });

        _context.EventParticipants.Remove(participation);
        await _context.SaveChangesAsync();

        return Ok(new { 
            message = "Đã rời khỏi sự kiện thành công!",
            eventId = id
        });
    }


    [HttpGet("pending")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<Event>>> GetPendingEvents()
    {
        try
        {
            var events = await _context.Events
                .Where(e => e.Status == "pending")
                .Include(e => e.Sport)
                .ToListAsync();
            return Ok(events);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Lỗi khi lấy danh sách sự kiện cần duyệt.", error = ex.Message });
        }
    }

    [HttpPost("{id}/approve")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> ApproveEvent(Guid id)
    {
        var evt = await _context.Events.FindAsync(id);
        if (evt == null) return NotFound();

        evt.Status = "approved";

        try
        {
            await _context.SaveChangesAsync();
            return Ok();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Lỗi khi duyệt sự kiện.", error = ex.Message });
        }
    }

    [HttpPost("{id}/reject")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> RejectEvent(Guid id, [FromBody] string reason)
    {
        var evt = await _context.Events.FindAsync(id);
        if (evt == null) return NotFound();

        evt.Status = "rejected";
        evt.RejectionReason = reason;

        try
        {
            await _context.SaveChangesAsync();
            return Ok();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Lỗi khi từ chối sự kiện.", error = ex.Message });
        }
    }
}